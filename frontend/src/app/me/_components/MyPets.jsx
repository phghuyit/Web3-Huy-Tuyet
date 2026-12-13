import { Cat, Dog } from "@/components/art/Mascots";
import { EmptyState } from "@/components/ui/States";
import { button } from "@/components/ui/button";
export default function MyPets() { return <section className="mt-8 rounded-[28px] border-2 border-cocoa/15 bg-white p-6 shadow-soft sm:p-8"><h2 className="text-2xl font-extrabold">Bé của tôi</h2><EmptyState title="Chưa có bé nào" art={<div aria-hidden="true" className="flex items-end"><Dog className="w-24" /><Cat sleepy fur="#dcd0ff" className="w-20" /></div>} action={<button type="button" className={button("pink")}>Thêm bé đầu tiên</button>}>Thêm hồ sơ để người chăm biết bé ăn gì, dị ứng gì, đã tiêm phòng chưa.</EmptyState></section>; }
