import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion } from "framer-motion";
import { Package, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { requestsApi } from "@/lib/api";

const RegisterRequester = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({
    itemDescription: "",
    originCountry: "",
    destinationCountry: "",
    packageSize: "",
    packageWeight: "",
    budget: "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error("Please login first");
      navigate("/login");
      return;
    }

    try {
      setLoading(true);

      // Convert packageSize to the expected format
      const sizeMap: { [key: string]: "small" | "medium" | "large" } = {
        small: "small",
        medium: "medium",
        large: "large",
      };

      // Parse size from input (e.g., "30x20x10" or "small")
      let packageSize: "small" | "medium" | "large" = "medium";
      const sizeInput = formData.packageSize.toLowerCase();
      if (sizeInput.includes("small") || sizeInput.includes("s")) {
        packageSize = "small";
      } else if (sizeInput.includes("large") || sizeInput.includes("l")) {
        packageSize = "large";
      } else {
        // Try to determine from dimensions
        const dimensions = sizeInput.match(/(\d+)/g);
        if (dimensions && dimensions.length >= 3) {
          const volume =
            parseInt(dimensions[0]) *
            parseInt(dimensions[1]) *
            parseInt(dimensions[2]);
          if (volume < 10000) packageSize = "small";
          else if (volume > 50000) packageSize = "large";
          else packageSize = "medium";
        }
      }

      await requestsApi.create({
        itemDescription: formData.itemDescription,
        originCountry: formData.originCountry,
        destinationCountry: formData.destinationCountry,
        packageSize: packageSize,
        packageWeight: parseFloat(formData.packageWeight),
        budget: parseFloat(formData.budget),
      });

      toast.success("Package request submitted successfully!");
      setTimeout(() => navigate("/matching"), 1500);
    } catch (error) {
      console.error("Error creating request:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to submit request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const countries = [
    "United States",
    "United Kingdom",
    "Canada",
    "Australia",
    "Germany",
    "France",
    "Japan",
    "China",
    "India",
    "Brazil",
    "Mexico",
    "Spain",
    "Italy",
    "Netherlands",
    "Sweden",
    "Norway",
    "Denmark",
    "Switzerland",
    "Belgium",
    "Austria",
    "Poland",
    "Portugal",
    "Greece",
    "Turkey",
    "South Korea",
    "Singapore",
    "Thailand",
    "Malaysia",
    "Indonesia",
    "Philippines",
    "New Zealand",
    "South Africa",
    "Argentina",
    "Chile",
    "Lebanon",
  ];

  return (
    <div className="container mx-auto px-4 pt-32 pb-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-2xl mx-auto"
      >
        <div className="text-center mb-8">
          <div className="inline-block bg-gradient-hero p-4 rounded-2xl mb-4">
            <Package className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-2">
            Register as Requester
          </h1>
          <p className="text-lg text-muted-foreground">
            Send packages across borders affordably
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="bg-card rounded-3xl p-8 shadow-card"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="itemDescription">Item Description</Label>
              <Textarea
                id="itemDescription"
                placeholder="Describe the item you want to send..."
                className="rounded-xl min-h-[100px]"
                value={formData.itemDescription}
                onChange={(e) =>
                  setFormData({ ...formData, itemDescription: e.target.value })
                }
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="originCountry">Origin Country</Label>
                <Select
                  value={formData.originCountry}
                  onValueChange={(value) =>
                    setFormData({ ...formData, originCountry: value })
                  }
                  required
                >
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select country" />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map((country) => (
                      <SelectItem key={country} value={country}>
                        {country}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="destinationCountry">Destination Country</Label>
                <Select
                  value={formData.destinationCountry}
                  onValueChange={(value) =>
                    setFormData({ ...formData, destinationCountry: value })
                  }
                  required
                >
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select country" />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map((country) => (
                      <SelectItem key={country} value={country}>
                        {country}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="packageSize">Package Size</Label>
                <Select
                  value={formData.packageSize}
                  onValueChange={(value) =>
                    setFormData({ ...formData, packageSize: value })
                  }
                  required
                >
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select size" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Small (up to 10cm)</SelectItem>
                    <SelectItem value="medium">Medium (10-50cm)</SelectItem>
                    <SelectItem value="large">Large (50cm+)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="packageWeight">Package Weight (kg)</Label>
                <Input
                  id="packageWeight"
                  type="number"
                  placeholder="e.g., 3"
                  className="rounded-xl"
                  value={formData.packageWeight}
                  onChange={(e) =>
                    setFormData({ ...formData, packageWeight: e.target.value })
                  }
                  min="0.1"
                  step="0.1"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="budget">Budget ($)</Label>
              <Input
                id="budget"
                type="number"
                placeholder="e.g., 40"
                className="rounded-xl"
                value={formData.budget}
                onChange={(e) =>
                  setFormData({ ...formData, budget: e.target.value })
                }
                min="0"
                step="0.01"
                required
              />
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full rounded-xl"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Request"
              )}
            </Button>
          </form>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default RegisterRequester;
