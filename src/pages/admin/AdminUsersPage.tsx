import { AdminLayout } from '../../components/AdminLayout';
import { SafeImage } from '../../components/SafeImage';
import { useVault } from '../../context/VaultContext';

export function AdminUsersPage() {
  const { allUsers, firebaseUser, setUserRole, settings } = useVault();

  const adminCount = allUsers.filter((u) => u.role === 'admin').length;
  const memberCount = allUsers.filter((u) => u.role === 'user').length;

  return (
    <AdminLayout title="Users & Access" activeSection="users">
      <main className="flex-1 p-gutter-md lg:p-8 flex flex-col gap-6 max-w-6xl w-full">
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-md bg-surface-container border border-outline-variant">
            <p className="font-label text-label-md text-on-surface-variant">Total Accounts</p>
            <p className="font-headline text-headline-md text-on-surface mt-1 tabular-nums">
              {allUsers.length}
            </p>
          </div>
          <div className="p-4 rounded-md bg-surface-container border border-outline-variant">
            <p className="font-label text-label-md text-on-surface-variant">Admins</p>
            <p className="font-headline text-headline-md text-primary mt-1 tabular-nums">
              {adminCount}
            </p>
          </div>
          <div className="p-4 rounded-md bg-surface-container border border-outline-variant">
            <p className="font-label text-label-md text-on-surface-variant">Community Users</p>
            <p className="font-headline text-headline-md text-secondary mt-1 tabular-nums">
              {memberCount}
            </p>
          </div>
        </section>

        <section className="w-full overflow-x-auto rounded-md border border-outline-variant bg-surface-container">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant">
                  User
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant">
                  UID
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant">
                  Role
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right">
                  Access Control
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {allUsers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center font-body text-body-md text-outline">
                    No registered users yet.
                  </td>
                </tr>
              ) : (
                allUsers.map((u) => {
                  const isSelf = u.uid === firebaseUser?.uid;
                  return (
                    <tr
                      key={u.uid}
                      className="hover:bg-surface-container-high transition-colors duration-state-change"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <SafeImage
                            src={u.photoURL || settings.logoUrl}
                            alt={u.displayName}
                            className="w-9 h-9 rounded-full object-cover border border-outline-variant shrink-0"
                            fallbackIcon="person"
                          />
                          <div>
                            <p className="font-label text-label-lg text-on-surface">
                              {u.displayName}{' '}
                              {isSelf && (
                                <span className="font-mono text-mono-sm text-outline">(You)</span>
                              )}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-mono-sm text-outline">
                        {u.uid.slice(0, 12)}…
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-md ${
                            u.role === 'admin'
                              ? 'bg-primary-container text-on-primary-container'
                              : 'bg-surface-container-high border border-outline-variant text-secondary'
                          }`}
                        >
                          {u.role === 'admin' ? 'Admin' : 'User'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {isSelf ? (
                          <span className="font-mono text-mono-sm text-outline">Owner Locked</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setUserRole(u.uid, u.role === 'admin' ? 'user' : 'admin')
                            }
                            className="px-3 py-1.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-label-sm hover:border-primary cursor-pointer"
                          >
                            {u.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </section>
      </main>
    </AdminLayout>
  );
}
