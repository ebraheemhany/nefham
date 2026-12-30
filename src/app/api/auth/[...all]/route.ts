import { openAccounts } from "@/lib/server/auth";
import { canSendMail } from "@/lib/server/mail";

async function handle(request: Request) {
  const accounts = await openAccounts();
  if (!accounts) return Response.json({ code: "ACCOUNTS_CLOSED", message: "Accounts are not set up." }, { status: 503 });
  if (new URL(request.url).pathname.endsWith("/request-password-reset") && !canSendMail()) {
    return Response.json({ code: "MAIL_CLOSED", message: "Mail is not set up." }, { status: 503 });
  }
  return accounts.auth.handler(request);
}

export { handle as GET, handle as POST };
