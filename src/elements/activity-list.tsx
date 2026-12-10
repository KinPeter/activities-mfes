export interface Activity {
  id: string;
  title: string;
  status: 'open' | 'in-progress' | 'done';
}

const demoActivities: Activity[] = [
  { id: 'act-001', title: 'Import Q3 transactions', status: 'done' },
  {
    id: 'act-002',
    title: 'Reconcile PK-Central balances',
    status: 'in-progress',
  },
  { id: 'act-003', title: 'Archive legacy activity logs', status: 'open' },
];

export function ActivityList() {
  return (
    <section>
      <h2>All Activities</h2>
      <ul>
        {demoActivities.map((activity) => (
          <li key={activity.id}>
            <strong>{activity.title}</strong>{' '}
            <span>
              [{activity.status}] — <code>{activity.id}</code>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
