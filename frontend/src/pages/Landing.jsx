import { Link } from "react-router-dom";

const POINTS = [
  [
    "01",
    "Accurate splits",
    "Equal, exact, percentage or shares, correct to the last paisa.",
  ],
  ["02", "Fewer payments", "Group debts are reduced to a short, clear list."],
  ["03", "UPI settlement", "Pay with a QR code or UPI link and keep a record."],
];

const PAYMENTS = [
  ["Arun", "Priya", "₹3,100.00"],
  ["Meena", "Priya", "₹2,200.00"],
  ["Karthik", "Priya", "₹900.00"],
];

const gold =
  "rounded-md bg-gradient-to-r from-[#d4a537] to-[#f3d27a] font-semibold text-black hover:brightness-110";

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#f5efe0]">
      <nav className="border-b border-[#d4a537]/25">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <span className="text-xl font-extrabold tracking-wide text-[#e8c15a]">
            FairShare
          </span>
          <div className="flex items-center gap-6">
            <Link
              to="/login"
              className="text-sm font-semibold hover:text-[#e8c15a]"
            >
              Sign in
            </Link>
            <Link to="/register" className={`${gold} px-5 py-2.5 text-sm`}>
              Create account
            </Link>
          </div>
        </div>
      </nav>

      <section className="mx-auto flex max-w-6xl flex-col items-center gap-14 px-6 py-20 lg:flex-row">
        <div className="flex-1">
          <h1 className="text-5xl font-bold leading-tight tracking-tight sm:text-6xl">
            Shared expenses,{" "}
            <span className="text-[#e8c15a]">settled with clarity.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg text-[#b5ad99]">
            Track group spending, see who has to pay and close balances in fewer
            steps.
          </p>
          <Link
            to="/register"
            className={`${gold} mt-9 inline-block px-8 py-3.5`}
          >
            Get started
          </Link>
        </div>

        <div className="w-full max-w-md rounded-xl border border-[#d4a537]/35 bg-[#131210] p-7 shadow-2xl shadow-[#d4a537]/10">
          <p className="text-sm text-[#b5ad99]">Sample settlement, Goa trip</p>
          <p className="mt-1 text-4xl font-bold text-[#e8c15a]">₹6,200.00</p>
          <ul className="mt-6 divide-y divide-[#d4a537]/20">
            {PAYMENTS.map(([from, to, amount]) => (
              <li
                key={from}
                className="flex items-center justify-between py-4 text-sm"
              >
                <span>
                  {from} <span className="text-[#b5ad99]">pays</span> {to}
                </span>
                <strong>{amount}</strong>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-[#d4a537]/25">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-16 md:flex-row">
          {POINTS.map(([number, title, text]) => (
            <div key={number} className="flex-1">
              <p className="text-sm font-semibold text-[#e8c15a]">{number}</p>
              <h2 className="mt-2 text-xl font-semibold">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#b5ad99]">
                {text}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
