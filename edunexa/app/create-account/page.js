import CreateAccountForm from "./CreateAccountForm";
import { isEmailDeliveryConfigured } from "@/lib/email";

const signupRoles = new Set(["STUDENT", "TEACHER", "PARENT"]);

export default async function CreateAccountPage({ searchParams }) {
  const params = await searchParams;
  const requestedRole = typeof params?.role === "string" ? params.role.toUpperCase() : "STUDENT";
  const initialRole = signupRoles.has(requestedRole) ? requestedRole : "STUDENT";
  const googleAccountExists = params?.googleSignup === "existing";
  const emailDeliveryAvailable = isEmailDeliveryConfigured();
  const developmentVerification = !emailDeliveryAvailable && process.env.NODE_ENV === "development";

  return <CreateAccountForm initialRole={initialRole} googleAccountExists={googleAccountExists} emailVerificationAvailable={emailDeliveryAvailable || developmentVerification} developmentVerification={developmentVerification} />;
}
