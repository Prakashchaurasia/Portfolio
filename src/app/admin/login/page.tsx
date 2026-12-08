import AdminLoginClient from "./AdminLoginClient";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ setup?: string; error?: string }>;
}) {
  const params = await searchParams;
  return (
    <AdminLoginClient
      setupRequired={params.setup === "required"}
      unauthorizedError={params.error === "unauthorized"}
    />
  );
}
