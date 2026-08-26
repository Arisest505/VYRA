import ResetPasswordForm from "@/components/auth/reset-password-form";

type SearchParams = Record<string, string | string[] | undefined>;

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<React.ReactElement> {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : "";

  if (!token) {
    return (
      <p className="text-center text-sm text-neutral-400">
        Enlace de recuperación inválido.
      </p>
    );
  }

  return <ResetPasswordForm token={token} />;
}
