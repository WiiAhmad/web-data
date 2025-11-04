import { PersonDialog } from "@/components/person-dialog"
import { PersonTable } from "@/components/person-table"
import { listPersons } from "@/lib/db/queries/person"

export default async function PersonsPage() {
  const persons = await listPersons()

  return (
    <div className="flex flex-1 flex-col gap-4 p-2">
        <div className="bg-muted/50 min-h-screen flex-1 rounded-xl md:min-h-min">
            <div className="p-4">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-semibold">Persons Management</h1>
                    <PersonDialog />
                </div>
                
                <div className="space-y-4">
                    <PersonTable initialPersons={persons} />
                </div>
            </div>
        </div>
    </div>
  )
}