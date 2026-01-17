import { ReactNode } from "react"

export default async function PublitRouteLayout({
  children,
}: {
  children: ReactNode
}) {
  return <main className="container my-6">{children}</main>
}
