import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { updateProfile } from "../../services";
import { Input, Button, Card } from "../../components";
import { Store, User, Phone, MapPin, Link2, Save, Mail } from "lucide-react";

export function VendorProfilePage() {
  const { profile, refreshProfile } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState({
    business_name: profile?.business_name || "",
    owner_name: profile?.owner_name || "",
    phone: profile?.phone || "",
    business_address: profile?.business_address || "",
    maps_link: profile?.maps_link || "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function validate(): Record<string, string> {
    const errs: Record<string, string> = {};
    if (!form.business_name.trim()) errs.business_name = "Business name is required";
    if (!form.owner_name.trim()) errs.owner_name = "Owner name is required";
    if (!form.phone.trim()) errs.phone = "Phone is required";
    if (!form.business_address.trim()) errs.business_address = "Address is required";
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    const { error } = await updateProfile(profile!.id, {
      business_name: form.business_name,
      owner_name: form.owner_name,
      phone: form.phone,
      business_address: form.business_address,
      maps_link: form.maps_link,
      updated_at: new Date().toISOString(),
    });

    setLoading(false);

    if (error) { toast(error.message, "error"); return; }
    toast("Profile updated successfully", "success");
    refreshProfile();
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
        <p className="text-sm text-slate-500 mt-1">Update your business information</p>
      </div>

      <Card className="p-6 md:p-8">
        {/* Read-only email */}
        <div className="mb-6">
          <Input label="Email" value={profile?.email || ""} disabled icon={<Mail className="w-4 h-4" />} />
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid md:grid-cols-2 gap-4">
            <Input
              label="Business Name"
              value={form.business_name}
              onChange={(e) => update("business_name", e.target.value)}
              error={errors.business_name}
              icon={<Store className="w-4 h-4" />}
            />
            <Input
              label="Owner Name"
              value={form.owner_name}
              onChange={(e) => update("owner_name", e.target.value)}
              error={errors.owner_name}
              icon={<User className="w-4 h-4" />}
            />
          </div>

          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            error={errors.phone}
            icon={<Phone className="w-4 h-4" />}
          />

          <Input
            label="Business Address"
            value={form.business_address}
            onChange={(e) => update("business_address", e.target.value)}
            error={errors.business_address}
            icon={<MapPin className="w-4 h-4" />}
          />

          <Input
            label="Google Maps Link"
            value={form.maps_link}
            onChange={(e) => update("maps_link", e.target.value)}
            icon={<Link2 className="w-4 h-4" />}
          />

          {form.maps_link && (
            <a href={form.maps_link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 font-medium">
              <Link2 className="w-4 h-4" /> Open in Google Maps
            </a>
          )}

          <Button type="submit" size="lg" loading={loading} className="w-full">
            <Save className="w-4 h-4" /> Save Changes
          </Button>
        </form>
      </Card>
    </div>
  );
}
