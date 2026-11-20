import { hero } from "@/app/content";

/** /bo-m1-m4/[id] giữ cột nội dung có tiêu đề chung; /console không dùng layout này (toàn màn hình). */
export default function SharedSetLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-display font-light text-balance">{hero.title}</h1>
      <div className="mt-8">{children}</div>
    </main>
  );
}
