import CustomerAuthForm from '@/components/portal/CustomerAuthForm';

export default function RegisterPage() {
  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4 bg-gray-50">
      <CustomerAuthForm mode="register" />
    </main>
  );
}
