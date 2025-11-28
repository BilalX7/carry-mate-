import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Plane, Package, Shield, Leaf } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const Home = () => {
  const { isAuthenticated } = useAuth();
  const features = [
    {
      icon: Plane,
      title: "Travel & Earn",
      description: "Turn your travel plans into income by delivering packages along your route",
    },
    {
      icon: Package,
      title: "Affordable Delivery",
      description: "Send packages across borders at a fraction of traditional shipping costs",
    },
    {
      icon: Shield,
      title: "Trusted & Secure",
      description: "Verified travelers and secure transactions for peace of mind",
    },
    {
      icon: Leaf,
      title: "Eco-Friendly",
      description: "Reduce carbon footprint by utilizing existing travel routes",
    },
  ];

  return (
    <>
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6 max-w-4xl mx-auto"
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="inline-block"
            >
              <div className="bg-gradient-hero p-6 rounded-3xl shadow-card inline-block">
                <Plane className="w-16 h-16 text-primary-foreground" />
              </div>
            </motion.div>

            <h1 className="text-5xl md:text-7xl font-bold text-foreground leading-tight">
              Welcome to <span className="bg-gradient-hero bg-clip-text text-transparent">CarryMate</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
              Affordable cross-country delivery by trusted travelers
            </p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="flex flex-col sm:flex-row gap-4 justify-center pt-8"
            >
              <Link to={isAuthenticated ? "/register-traveler" : "/register"}>
                <Button size="lg" className="text-lg px-8 py-6 rounded-2xl shadow-card hover:shadow-hover transition-all">
                  <Plane className="w-5 h-5 mr-2" />
                  Register as Traveler
                </Button>
              </Link>
              <Link to={isAuthenticated ? "/register-requester" : "/register"}>
                <Button variant="outline" size="lg" className="text-lg px-8 py-6 rounded-2xl shadow-card hover:shadow-hover transition-all border-2">
                  <Package className="w-5 h-5 mr-2" />
                  Register as Requester
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Why Choose CarryMate?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Connect with travelers worldwide and make package delivery simple, affordable, and sustainable
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
                className="bg-card rounded-2xl p-6 shadow-card hover:shadow-hover transition-all"
              >
                <div className="bg-gradient-hero p-3 rounded-xl inline-block mb-4">
                  <feature.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              How It Works
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { step: "1", title: "Register", desc: "Sign up as a traveler or requester" },
              { step: "2", title: "Connect", desc: "Find matches based on routes and needs" },
              { step: "3", title: "Deliver", desc: "Complete the delivery and earn or save" },
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.2, duration: 0.5 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="bg-gradient-hero text-primary-foreground w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4 shadow-card">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  {item.title}
                </h3>
                <p className="text-muted-foreground">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="bg-gradient-hero rounded-3xl p-12 text-center shadow-hover"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-xl text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
              Join thousands of travelers and requesters making deliveries smarter and more sustainable
            </p>
            <Link to="/register">
              <Button size="lg" variant="secondary" className="text-lg px-8 py-6 rounded-2xl">
                Join CarryMate Today
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </>
  );
};

export default Home;
