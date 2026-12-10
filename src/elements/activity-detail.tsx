export interface ActivityDetailProps {
  activityId?: string;
}

export function ActivityDetail({ activityId }: ActivityDetailProps) {
  return (
    <section>
      <h2>Activity detail</h2>
      {activityId ? (
        <p>
          Showing details for <code>{activityId}</code>.
        </p>
      ) : (
        <p>
          No <code>activity-id</code> attribute set.
        </p>
      )}
    </section>
  );
}
