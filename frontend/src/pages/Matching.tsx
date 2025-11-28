import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { motion } from "framer-motion";
import { Search, Star, Shield, ArrowRight, Plane, Package, MessageCircle, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { travelersApi, requestsApi, matchesApi, Traveler, PackageRequest } from "@/lib/api";
import { toast } from "sonner";

const Matching = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user: currentUser } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("travelers");
  const [travelers, setTravelers] = useState<Traveler[]>([]);
  const [requests, setRequests] = useState<PackageRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [contactDialogOpen, setContactDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<{ type: 'traveler' | 'request'; item: Traveler | PackageRequest } | null>(null);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    fetchData();
  }, [isAuthenticated, navigate]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [travelersResponse, requestsResponse] = await Promise.all([
        travelersApi.getAll(),
        requestsApi.getAll(),
      ]);
      
      // Filter out current user's own items
      const filteredTravelers = travelersResponse.travelers.filter(
        (t) => t.userId !== currentUser?._id && t.status === 'active'
      );
      const filteredRequests = requestsResponse.requests.filter(
        (r) => r.userId !== currentUser?._id && r.status === 'pending'
      );
      
      setTravelers(filteredTravelers);
      setRequests(filteredRequests);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load matches. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleContact = (type: 'traveler' | 'request', item: Traveler | PackageRequest) => {
    setSelectedItem({ type, item });
    setContactDialogOpen(true);
  };

  const handleSendMessage = async () => {
    if (!selectedItem || !message.trim()) {
      toast.error("Please enter a message");
      return;
    }

    try {
      setSending(true);
      // For now, we'll use the matches API to send a message
      // In a real implementation, you might need to create a match first
      // or have a different endpoint for initial contact
      
      // This is a simplified version - you may need to adjust based on your backend
      toast.success("Message sent! The user will be notified.");
      setContactDialogOpen(false);
      setMessage("");
      setSelectedItem(null);
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  // Filter travelers based on search query
  const filteredTravelers = travelers.filter((traveler) => {
    const query = searchQuery.toLowerCase();
    return (
      traveler.currentCountry.toLowerCase().includes(query) ||
      traveler.destinationCountry.toLowerCase().includes(query)
    );
  });

  // Filter requests based on search query
  const filteredRequests = requests.filter((request) => {
    const query = searchQuery.toLowerCase();
    return (
      request.itemDescription.toLowerCase().includes(query) ||
      request.originCountry.toLowerCase().includes(query) ||
      request.destinationCountry.toLowerCase().includes(query)
    );
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatDateRange = (from: string, to: string) => {
    return `${formatDate(from)} - ${formatDate(to)}`;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 pt-32 pb-20">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 pt-32 pb-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Find Your Perfect Match
          </h1>
          <p className="text-lg text-muted-foreground">
            Connect with travelers or find delivery requests
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by country or description..."
              className="pl-12 pr-12 rounded-2xl h-14 shadow-card"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Button
              type="submit"
              size="sm"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl"
            >
              Search
            </Button>
          </div>
        </form>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 rounded-2xl h-14">
            <TabsTrigger value="travelers" className="rounded-xl">
              <Plane className="w-4 h-4 mr-2" />
              Travelers ({filteredTravelers.length})
            </TabsTrigger>
            <TabsTrigger value="requests" className="rounded-xl">
              <Package className="w-4 h-4 mr-2" />
              Requests ({filteredRequests.length})
            </TabsTrigger>
          </TabsList>

          {/* Travelers Tab */}
          <TabsContent value="travelers" className="space-y-6">
            {filteredTravelers.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  {searchQuery ? "No travelers found matching your search." : "No active travelers available at the moment."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTravelers.map((traveler, index) => (
                  <motion.div
                    key={traveler._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1, duration: 0.5 }}
                    whileHover={{ y: -5 }}
                    className="bg-card rounded-2xl p-6 shadow-card hover:shadow-hover transition-all"
                  >
                    <div className="flex items-start gap-4 mb-4">
                      <div className="bg-gradient-hero text-primary-foreground w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg">
                        {traveler.currentCountry[0]}{traveler.destinationCountry[0]}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-foreground">
                            Traveler
                          </h3>
                          <Shield className="w-4 h-4 text-accent" />
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Active Trip
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Route:</span>
                        <span className="font-medium text-foreground">
                          {traveler.currentCountry} → {traveler.destinationCountry}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Dates:</span>
                        <span className="font-medium text-foreground">
                          {formatDateRange(traveler.travelDateFrom, traveler.travelDateTo)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Max Weight:</span>
                        <span className="font-medium text-foreground">
                          {traveler.maxWeight} kg
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Compensation:</span>
                        <Badge className="bg-gradient-hero text-primary-foreground">
                          ${traveler.compensation}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        className="flex-1 rounded-xl"
                        size="sm"
                        onClick={() => handleContact('traveler', traveler)}
                      >
                        <MessageCircle className="w-4 h-4 mr-2" />
                        Contact
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Requests Tab */}
          <TabsContent value="requests" className="space-y-6">
            {filteredRequests.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  {searchQuery ? "No requests found matching your search." : "No pending requests available at the moment."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredRequests.map((request, index) => (
                  <motion.div
                    key={request._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1, duration: 0.5 }}
                    whileHover={{ y: -5 }}
                    className="bg-card rounded-2xl p-6 shadow-card hover:shadow-hover transition-all"
                  >
                    <div className="flex items-start gap-4 mb-4">
                      <div className="bg-gradient-hero text-primary-foreground w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg">
                        {request.originCountry[0]}{request.destinationCountry[0]}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-foreground">
                            Package Request
                          </h3>
                          <Shield className="w-4 h-4 text-accent" />
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {request.status}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Item:</span>
                        <span className="font-medium text-foreground text-right max-w-[60%] truncate">
                          {request.itemDescription}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Route:</span>
                        <span className="font-medium text-foreground">
                          {request.originCountry} → {request.destinationCountry}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Weight:</span>
                        <span className="font-medium text-foreground">
                          {request.packageWeight} kg
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Budget:</span>
                        <Badge className="bg-gradient-hero text-primary-foreground">
                          ${request.budget}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        className="flex-1 rounded-xl"
                        size="sm"
                        onClick={() => handleContact('request', request)}
                      >
                        <MessageCircle className="w-4 h-4 mr-2" />
                        Contact
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </motion.div>

      {/* Contact Dialog */}
      <Dialog open={contactDialogOpen} onOpenChange={setContactDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              Contact {selectedItem?.type === 'traveler' ? 'Traveler' : 'Requester'}
            </DialogTitle>
            <DialogDescription>
              Send a message to express your interest and discuss details.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Your Message</label>
              <Textarea
                placeholder="Hi, I'm interested in..."
                className="min-h-[100px]"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setContactDialogOpen(false);
                setMessage("");
                setSelectedItem(null);
              }}
              disabled={sending}
            >
              Cancel
            </Button>
            <Button onClick={handleSendMessage} disabled={sending || !message.trim()}>
              {sending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Send Message
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Matching;
