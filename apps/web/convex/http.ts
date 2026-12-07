import { httpRouter } from 'convex/server';
import { verifyWebhook } from '@clerk/backend/webhooks';
import { internal } from './_generated/api';
import { env, httpAction } from './_generated/server';

const http = httpRouter();

// Clerk dashboard -> Webhooks endpoint: <deployment>.convex.site/clerk-users-webhook
http.route({
  path: '/clerk-users-webhook',
  method: 'POST',
  handler: httpAction(async (ctx, request) => {
    let evt;
    try {
      evt = await verifyWebhook(request, {
        signingSecret: env.CLERK_WEBHOOK_SIGNING_SECRET,
      });
    } catch (err) {
      console.error('Clerk webhook verification failed:', err);
      return new Response('Verification failed', { status: 400 });
    }

    switch (evt.type) {
      case 'user.created':
      case 'user.updated': {
        const {
          id,
          first_name,
          last_name,
          email_addresses,
          primary_email_address_id,
          updated_at,
        } = evt.data;
        const name =
          [first_name, last_name].filter(Boolean).join(' ') || undefined;
        const email = email_addresses.find(
          (e) => e.id === primary_email_address_id,
        )?.email_address;
        await ctx.runMutation(internal.users.upsertFromClerk, {
          clerkId: id,
          name,
          email,
          clerkUpdatedAt: updated_at,
        });
        break;
      }
      case 'user.deleted':
        if (evt.data.id)
          await ctx.runMutation(internal.users.deleteFromClerk, {
            clerkId: evt.data.id,
          });
        break;
    }
    return new Response(null, { status: 200 });
  }),
});

export default http;
