import Link from "next/link";
import StatusScreen from "@/components/StatusScreen";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <StatusScreen
      code="404"
      title="That page isn't here"
      actions={<Link href="/" className="btn-primary col-span-2">Back to Today</Link>}
    >
      <p>The link may be old or mistyped. Nothing is wrong with your data.</p>
    </StatusScreen>
  );
}
