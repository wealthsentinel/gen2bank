import React from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Container } from "@/components/ui/primitives/Container";
import { Section } from "@/components/ui/primitives/Section";
import { Button } from "@/components/ui/primitives/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives/Card";
import { Shield, Banknote, Network, Hexagon } from "lucide-react";

const fadeUpVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0 },
};

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground selection:bg-primary/20">
      
      {/* Navigation Shell */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <Container>
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <Hexagon className="h-6 w-6 text-primary" strokeWidth={2.5} />
              <span className="text-lg font-semibold tracking-tight">Sentinel</span>
            </div>
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                Platform
              </Link>
              <Link href="/" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                About
              </Link>
              <Link href="/" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                Contact
              </Link>
              <div className="h-4 w-px bg-border/50" />
              <Link href="/login" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                Sign in
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Request access
              </Link>
            </nav>
            {/* Mobile menu placeholder if needed */}
            <div className="md:hidden">
              <Link href="/login">
                <Button variant="ghost" size="sm">Sign in</Button>
              </Link>
            </div>
          </div>
        </Container>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <Section className="relative overflow-hidden pt-24 md:pt-32 pb-20">
          <Container>
            <motion.div 
              className="flex max-w-[800px] flex-col gap-6"
              initial="hidden"
              animate="visible"
              variants={{
                visible: { transition: { staggerChildren: 0.1 } },
              }}
            >
              <motion.h1 
                variants={fadeUpVariants}
                className="text-5xl md:text-7xl font-semibold tracking-tight text-foreground leading-[1.1]"
              >
                Modern Investment<br />
                <span className="text-muted-foreground">Infrastructure.</span>
              </motion.h1>
              
              <motion.p 
                variants={fadeUpVariants}
                className="text-lg md:text-xl text-muted-foreground max-w-[600px] leading-relaxed"
              >
                A transparent, systematic platform for long-term investors. Built with 
                institutional-grade security and uncompromising precision.
              </motion.p>
              
              <motion.div variants={fadeUpVariants} className="flex flex-wrap items-center gap-4 pt-4">
                <Button size="lg" className="px-8" onClick={() => console.log('Request Access')}>
                  Request Access
                </Button>
                <Button size="lg" variant="outline" className="px-8" onClick={() => console.log('Learn More')}>
                  Learn More
                </Button>
              </motion.div>
            </motion.div>
          </Container>
        </Section>

        {/* Trust Cards Section */}
        <Section className="bg-secondary/20 border-y border-border/50">
          <Container>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1, duration: 0.5 }}
              >
                <Card className="h-full bg-background/50 border-border/50 hover:border-border transition-colors">
                  <CardHeader>
                    <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-md bg-secondary text-foreground">
                      <Banknote className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-xl">Transparent Pricing</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed">
                      Clear, flat-fee structures with no hidden charges. We align our success purely with your long-term outcomes.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2, duration: 0.5 }}
              >
                <Card className="h-full bg-background/50 border-border/50 hover:border-border transition-colors">
                  <CardHeader>
                    <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-md bg-secondary text-foreground">
                      <Shield className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-xl">Institutional Security</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed">
                      Enterprise-grade data protection, strict access controls, and comprehensive audit trails built into the core.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                <Card className="h-full bg-background/50 border-border/50 hover:border-border transition-colors">
                  <CardHeader>
                    <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-md bg-secondary text-foreground">
                      <Network className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-xl">Structured Governance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed">
                      Systematic investment processes supported by robust compliance frameworks and rigorous portfolio oversight.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

            </div>
          </Container>
        </Section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-auto py-8">
        <Container>
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} Gen2 Holdings Ltd. All rights reserved.
            </p>
            <p className="text-xs text-muted-foreground max-w-xl text-center md:text-right">
              Sentinel is operated by Gen2 Holdings Ltd. This platform is for information purposes only and does not constitute financial advice.
            </p>
          </div>
        </Container>
      </footer>

    </div>
  );
}
