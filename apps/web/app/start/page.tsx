import { redirect } from "next/navigation";
import { OnboardingForm } from "@/components/OnboardingForm";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

function safeNext(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/desk";
}

export default async function StartPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const params = await searchParams;
  const next = safeNext(params.next);
  const session = await getSession();
  if (session?.name) redirect(next);

  return <OnboardingForm next={next} />;
}
