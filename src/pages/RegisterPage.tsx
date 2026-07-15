import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { Input, Button } from "../components";
import { Egg, Mail, Lock, Store, User, Phone, MapPin, Link2, ArrowLeft } from "lucide-react";

interface FormErrors {
  businessName?: string;
  ownerName?: string;
  phone?: string;
  email?: string;
  password?: string;
  businessAddress?: string;
  mapsLink?: string;
}

export function RegisterPage() {
  const { signUp } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    businessName: "",
    ownerName: "",
    phone: "",
    email: "",
    password: "",
    businessAddress: "",
    mapsLink: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function validate(): FormErrors {
    const errs: FormErrors = {};
    if (!form.businessName.trim()) errs.businessName = "Business name is required";
    if (!form.ownerName.trim()) errs.ownerName = "Owner name is required";
    if (!form.phone.trim()) errs.phone = "Phone is required";
    if (!form.email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Invalid email format";
    if (!form.password) errs.password = "Password is required";
    else if (form.password.length < 6) errs.password = "Password must be at least 6 characters";
    if (!form.businessAddress.trim()) errs.businessAddress = "Business address is required";
    if (!form.mapsLink.trim()) errs.mapsLink = "Google Maps link is required";
    else if (!form.mapsLink.startsWith("http")) errs.mapsLink = "Must be a valid URL starting with http";
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    const { error } = await signUp({
      email: form.email,
      password: form.password,
      businessName: form.businessName,
      ownerName: form.ownerName,
      phone: form.phone,
      businessAddress: form.businessAddress,
      mapsLink: form.mapsLink,
    });
    setLoading(false);

    if (error) {
      toast(error, "error");
      return;
    }

    toast("Account created successfully! Please sign in.", "success");
    navigate("/login?role=vendor");
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <div className="px-6 py-5">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to home
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 pb-12">
        <div className="w-full max-w-2xl">
          <div className="flex flex-col items-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-amber-500 flex items-center justify-center mb-4">
              <Egg className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Create vendor account</h1>
            <p className="text-sm text-slate-500 mt-1">Register your business to start ordering</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8 space-y-5">
            <div className="grid md:grid-cols-2 gap-4">
              <Input
                label="Business Name"
                placeholder="Fresh Mart"
                value={form.businessName}
                onChange={(e) => update("businessName", e.target.value)}
                error={errors.businessName}
                icon={<Store className="w-4 h-4" />}
              />
              <Input
                label="Owner Name"
                placeholder="John Doe"
                value={form.ownerName}
                onChange={(e) => update("ownerName", e.target.value)}
                error={errors.ownerName}
                icon={<User className="w-4 h-4" />}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <Input
                label="Phone"
                placeholder="+1 234 567 8900"
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                error={errors.phone}
                icon={<Phone className="w-4 h-4" />}
              />
              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                error={errors.email}
                icon={<Mail className="w-4 h-4" />}
              />
            </div>

            <Input
              label="Password"
              type="password"
              placeholder="At least 6 characters"
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              error={errors.password}
              icon={<Lock className="w-4 h-4" />}
            />

            <Input
              label="Business Address"
              placeholder="123 Main Street, City, State"
              value={form.businessAddress}
              onChange={(e) => update("businessAddress", e.target.value)}
              error={errors.businessAddress}
              icon={<MapPin className="w-4 h-4" />}
            />

            <Input
              label="Google Maps Link"
              placeholder="https://maps.google.com/..."
              value={form.mapsLink}
              onChange={(e) => update("mapsLink", e.target.value)}
              error={errors.mapsLink}
              icon={<Link2 className="w-4 h-4" />}
            />

            <Button type="submit" size="lg" loading={loading} className="w-full">
              Create Account
            </Button>

            <p className="text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link to="/login?role=vendor" className="font-semibold text-slate-900 underline underline-offset-2">
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
