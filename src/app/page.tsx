import { redirect } from "next/navigation"
import { auth } from "@clerk/nextjs/server"

import { SignInButton, SignUpButton } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"

export default async function HomePage() {
  const { userId } = await auth()
  if (userId != null) return redirect("/events")

  return (
    <div className="text-center container my-4">
      <h1 className="text-3xl mb-4">Fancy home page</h1>

      <div className="flex flex-wrap justify-center items-center gap-2 md:flex-row">
        <Button asChild>
          <SignInButton />
        </Button>
        <Button variant="outline" asChild>
          <SignUpButton />
        </Button>
      </div>
    </div>
  )
}
