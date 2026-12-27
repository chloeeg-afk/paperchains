// Runs every 15 minutes: morning quotes, evening reminders, nudges and cheers.
import {db, send} from '../lib/push.mjs';
export default async () => {
  const jobs = await db('/rest/v1/rpc/due_pushes', {method:'POST', body:'{}'});
  console.log('sent', await send(jobs));
};
export const config = {schedule:'*/15 * * * *'};
