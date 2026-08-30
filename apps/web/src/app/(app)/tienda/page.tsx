import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { CosmeticShop } from "@/components/profile/cosmetic-shop";

export const dynamic = "force-dynamic";

export default async function TiendaPage(): Promise<React.ReactElement> {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <main className="mx-auto max-w-6xl pt-6">
      <CosmeticShop />
    </main>
  );
}
