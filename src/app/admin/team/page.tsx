import type { Metadata } from "next";
import { Gate } from "@/components/admin/gate";
import { TeamList } from "@/components/admin/team-list";
import { team } from "@/lib/server/staff";

export const metadata: Metadata = { title: "الفريق" };

export default function TeamPage() {
  return (
    <>
      <h1 className="font-display">الفريق</h1>
      <Gate page={async (user) => <TeamList members={await team()} me={user.id} />} />
    </>
  );
}
