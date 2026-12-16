import Link from "next/link";
import { CatFace, Dog } from "@/components/art/Mascots";
import { BecomeSitterLink } from "@/components/session/AccountMenu";
import Icon from "@/components/ui/Icon";
import { button } from "@/components/ui/button";
import { ABOUT_POINTS, ABOUT_STATS } from "@/lib/mock/home";
import SectionTitle from "./SectionTitle";

export default function AboutUs() {
  return (
    <section id="ve-chung-toi" className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-[0.85fr_1.15fr]">
      <div>
        <SectionTitle title="PawMew là ai?">
          PawMew kết nối chủ thú cưng với bảo mẫu đã được xác minh, để bé được chăm tận tình khi bạn bận hoặc đi xa.
        </SectionTitle>

        <div aria-hidden="true" className="reveal relative mt-8 hidden h-44 lg:block">
          <CatFace fur="#dcd0ff" className="bob absolute bottom-0 left-4 w-36" />
          <Dog className="absolute bottom-0 left-40 w-40" />
        </div>

        <dl className="reveal mt-8 grid grid-cols-3 gap-3">
          {ABOUT_STATS.map((stat) => (
            <div key={stat.label} className="flex flex-col rounded-[24px] border-2 border-cocoa/15 bg-white p-4 text-center">
              <dt className="order-2 text-sm text-cocoa/75">{stat.label}</dt>
              <dd className="font-display text-2xl font-extrabold">{stat.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/register" className={button("pink")}>
            Đăng ký gửi bé
          </Link>
          <BecomeSitterLink className={button("white")}>Trở thành bảo mẫu</BecomeSitterLink>
        </div>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2">
        {ABOUT_POINTS.map((point, index) => (
          <li key={point.title} className={`reveal ${index % 2 ? "sm:mt-8" : ""}`}>
            <article className={`${point.color} h-full rounded-[28px] p-6 transition-[translate,box-shadow] duration-300 hover:-translate-y-2 hover:shadow-soft`}>
              <span className="grid size-12 place-items-center rounded-full border-2 border-cocoa bg-white">
                <Icon name={point.icon} />
              </span>
              <h3 className="mt-4 text-xl font-bold">{point.title}</h3>
              <p className="mt-1 text-cocoa/80">{point.text}</p>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
