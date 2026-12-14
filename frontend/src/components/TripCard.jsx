import { formatMoney } from "../utils/money";
import { Button } from "./ui";

export default function TripCard({ group, expenses }) {
  const share = () => {
    const total = expenses.reduce((sum, e) => sum + e.amountPaise, 0);
    const spent = new Map();
    expenses.forEach((e) =>
      spent.set(e.paidBy.name, (spent.get(e.paidBy.name) || 0) + e.amountPaise),
    );
    const [top] = [...spent].sort((a, b) => b[1] - a[1]);

    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#0a0a0a";
    ctx.fillRect(0, 0, 1080, 1080);
    ctx.strokeStyle = "#d4a537";
    ctx.lineWidth = 8;
    ctx.strokeRect(40, 40, 1000, 1000);
    ctx.textAlign = "center";

    const write = (text, y, size, color) => {
      ctx.fillStyle = color;
      ctx.font = `bold ${size}px "Segoe UI", sans-serif`;
      ctx.fillText(text, 540, y, 920);
    };
    write("FairShare", 160, 44, "#e8c15a");
    write(group.name, 340, 96, "#f5efe0");
    write("Total spent", 460, 40, "#b5ad99");
    write(formatMoney(total), 590, 120, "#e8c15a");
    write(
      top
        ? `Top spender: ${top[0]} (${formatMoney(top[1])})`
        : "No expenses yet",
      750,
      48,
      "#f5efe0",
    );
    write(
      `${group.members.length} members, ${expenses.length} expenses`,
      850,
      40,
      "#b5ad99",
    );

    canvas.toBlob(async (blob) => {
      const file = new File([blob], "trip-summary.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] }).catch(() => {});
        return;
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = file.name;
      link.click();
      URL.revokeObjectURL(link.href);
    });
  };

  return (
    <Button variant="secondary" onClick={share}>
      Share trip card
    </Button>
  );
}
