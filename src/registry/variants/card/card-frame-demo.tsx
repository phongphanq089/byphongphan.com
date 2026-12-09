import { ArrowUpRight } from "lucide-react"

import { Badge } from "@/registry/ui/badge"
import { Button } from "@/registry/ui/button"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardFrame,
  CardFrameAction,
  CardFrameDescription,
  CardFrameFooter,
  CardFrameHeader,
  CardFrameTitle,
  CardHeader,
  CardPanel,
  CardTitle,
} from "@/registry/ui/card"

export function CardFrameDemo() {
  return (
    <div className="w-full max-w-md p-6">
      <CardFrame>
        <CardFrameHeader>
          <CardFrameTitle>Deployment</CardFrameTitle>
          <CardFrameDescription>
            Production cluster &amp; edge routing
          </CardFrameDescription>
          <CardFrameAction>
            <Badge variant="success" size="xs">
              Healthy
            </Badge>
          </CardFrameAction>
        </CardFrameHeader>

        <Card>
          <CardHeader>
            <CardTitle>byphongphan.com</CardTitle>
            <CardDescription>
              Edge SSR via TanStack Start on Netlify
            </CardDescription>
            <CardAction>
              <Button variant="outline" size="xs">
                Inspect
                <ArrowUpRight className="size-3" />
              </Button>
            </CardAction>
          </CardHeader>
          <CardPanel>
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="rounded-lg border border-border/60 bg-muted/30 p-2.5">
                <span className="text-muted-foreground">Region</span>
                <p className="mt-0.5 font-mono font-medium">sin1</p>
              </div>
              <div className="rounded-lg border border-border/60 bg-muted/30 p-2.5">
                <span className="text-muted-foreground">Latency</span>
                <p className="mt-0.5 font-mono font-medium">18ms</p>
              </div>
              <div className="rounded-lg border border-border/60 bg-muted/30 p-2.5">
                <span className="text-muted-foreground">Uptime</span>
                <p className="mt-0.5 font-mono font-medium">99.98%</p>
              </div>
            </div>
          </CardPanel>
          <CardFooter className="justify-between text-xs text-muted-foreground">
            <span>Last deploy 2m ago</span>
            <Button size="xs">Redeploy</Button>
          </CardFooter>
        </Card>

        <CardFrameFooter className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Auto-scaling enabled</span>
          <span className="font-mono">v2.4.0</span>
        </CardFrameFooter>
      </CardFrame>
    </div>
  )
}

export default CardFrameDemo
