export default function BillingCard({ plan, billing }: any) {

  const total = billing.reduce(
    (acc: number, b: any) => acc + Number(b.total_cost),
    0
  );

  return (
    <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-4 rounded-xl">
      <h2 className="font-bold">💼 Plan: {plan?.name}</h2>
      <p>Total Spend: ${total.toFixed(4)}</p>
    </div>
  );
}
