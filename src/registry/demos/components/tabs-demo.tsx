import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs"

export function TabsDemo() {
  return (
    <div className="flex w-full max-w-md flex-col items-center justify-center gap-8 p-6">
      <Tabs defaultValue="account" className="w-full">
        <TabsList>
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="password">Password</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
        </TabsList>
        <TabsContent value="account" className="pt-3 text-muted-foreground">
          Update your profile details, display name, and public bio.
        </TabsContent>
        <TabsContent value="password" className="pt-3 text-muted-foreground">
          Rotate your password and manage two-factor authentication.
        </TabsContent>
        <TabsContent value="billing" className="pt-3 text-muted-foreground">
          Review invoices, payment methods, and active plan usage.
        </TabsContent>
      </Tabs>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList variant="line">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="pt-3 text-muted-foreground">
          Line variant with spring-animated underline indicator.
        </TabsContent>
        <TabsContent value="analytics" className="pt-3 text-muted-foreground">
          Track engagement, latency, and conversion metrics in real time.
        </TabsContent>
        <TabsContent value="reports" className="pt-3 text-muted-foreground">
          Export scheduled CSV and JSON snapshots for your team.
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default TabsDemo
