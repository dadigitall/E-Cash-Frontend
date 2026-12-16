import RequestCard from "./RequestCard";
import { SkeletonRows } from "../ui/Kit";

export default function RequestHistory({ requests, onProofUploaded, loading = false }) {
  if (loading && requests.length === 0) {
    return <SkeletonRows rows={3} label="Chargement de vos demandes…" />;
  }

  return (
    <div className="space-y-4">
      {requests.map((request, i) => (
        <RequestCard
          key={request.id}
          request={request}
          index={i}
          onProofUploaded={onProofUploaded}
        />
      ))}
    </div>
  );
}
