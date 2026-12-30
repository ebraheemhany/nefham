import Link from "next/link";
import { Gate } from "@/components/admin/gate";
import { Render, type RenderName } from "@/components/home/render";
import { allCourses, count, questionForms } from "@/lib/course";
import { overview } from "@/lib/server/editing";

const many = (n: number, one: string, two: string, few: string, more: string) => count(n, { ar: [one, two, few, more] });

export default function AdminHome() {
  return (
    <>
      <h1 className="font-display">نظرة عامة</h1>
      <Gate page={Overview} />
    </>
  );
}

async function Overview() {
  const { live, drafts, waiting, bookings, applicants } = await overview();
  const all = allCourses().length;
  const rows: { href: string; art: RenderName; title: string; text: string; urgent?: boolean }[] = [
    {
      href: "/admin/bookings",
      art: "headset",
      title: bookings === 0 ? "لا طلبات حجز جديدة" : many(bookings, "طلب حجز ينتظر ردّك", "طلبا حجز ينتظران ردّك", "طلبات حجز تنتظر ردّك", "طلب حجز ينتظر ردّك"),
      text: "تواصل مع الأسرة على واتساب، ثم أكّد الموعد.",
      urgent: bookings > 0,
    },
    ...(applicants > 0
      ? [
          {
            href: "/admin/teachers",
            art: "medal" as const,
            title: many(applicants, "معلّم يريد الانضمام", "معلّمان يريدان الانضمام", "معلّمين يريدون الانضمام", "معلّمًا يريدون الانضمام"),
            text: "شاهد شرحهم، ثم تواصل معهم على واتساب.",
            urgent: true,
          },
        ]
      : []),
    {
      href: "/admin/courses",
      art: "books",
      title: live === 0 ? "الموقع يعرض المنهج التجريبي" : `${live} من ${all} مادة بمنهجها الحقيقي`,
      text: drafts > 0 ? `${many(drafts, "مادة واحدة", "مادتان", "مواد", "مادة")} في المسودة لم تُنشر بعد.` : "اختر صفًا، واكتب وحدات كل مادة ودروسها.",
    },
    {
      href: "/admin/courses",
      art: "pencil",
      title: waiting === 0 ? "لا أسئلة في المسودات" : `${count(waiting, questionForms)} في المسودات`,
      text: "راجع السؤال وإجابته وشرحه قبل نشره.",
    },
  ];
  return (
    <ul className="admin-rows">
      {rows.map((row) => (
        <li key={row.title}>
          <Link href={row.href} className="admin-card" data-urgent={row.urgent ?? false}>
            <Render name={row.art} sizes="96px" eager />
            <span>
              <strong className="font-display">{row.title}</strong>
              <span>{row.text}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
