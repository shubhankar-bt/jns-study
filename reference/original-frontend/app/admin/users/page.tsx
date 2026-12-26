import { AdminLayout, SimpleTable } from '@/components/admin-ui';
export default function AdminUsersPage() { return <AdminLayout title="Users"><p>View the learners and administrators connected to JNS STUDY.</p><SimpleTable type="users" /></AdminLayout>; }
