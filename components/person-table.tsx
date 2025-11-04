"use client"

import { useState, useEffect, useActionState } from "react"
import { Edit, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { PersonDialog } from "./person-dialog"
import { deletePersonAction, getPersonsAction } from "@/app/(dashboard)/dashboard/persons/action"
import { ActionState } from "@/lib/auth/middleware"

interface Person {
  id: number
  name: string
  bordDate: Date
  bornPlace: string
  address: string
  bloodType: string
  religion: string
  profilepict?: string | null
  rt: number
  rw: number
  kelurahan: string
  kecamatan: string
  city: string
  province: string
  postalCode: string
  createdAt: Date
  updatedAt: Date
  updatedBy: number
  deletedAt?: Date | null
}

interface PersonTableProps {
  initialPersons?: Person[]
}

const initialState: ActionState = { error: '' }

export function PersonTable({ initialPersons = [] }: PersonTableProps) {
  const [persons, setPersons] = useState<Person[]>(initialPersons)
  const [loading, setLoading] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  
  // State for delete action
  const [deleteState, deleteAction, deletePending] = useActionState<ActionState, FormData>(
    deletePersonAction,
    initialState
  )

  const fetchPersons = async () => {
    try {
      setLoading(true)
      const result = await getPersonsAction(initialState, new FormData())
      if ('success' in result && result.success && result.data) {
        setPersons(result.data || [])
      } else if ('error' in result) {
        console.error("Error fetching persons:", result.error)
      }
    } catch (error) {
      console.error("Error fetching persons:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Only fetch on mount if no initial data, otherwise only on refresh
    if (initialPersons.length === 0) {
      fetchPersons()
    }
  }, [refreshKey])

  // Handle delete action result
  useEffect(() => {
    if (deleteState.success) {
      setRefreshKey(prev => prev + 1) // Trigger refresh
    }
  }, [deleteState.success])

  const handleEditSuccess = () => {
    setRefreshKey(prev => prev + 1) // Trigger refresh
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (persons.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No persons found. Add your first person to get started.</p>
      </div>
    )
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Birth Date</TableHead>
            <TableHead>Born Place</TableHead>
            <TableHead>Blood Type</TableHead>
            <TableHead>Religion</TableHead>
            <TableHead>Address</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {persons.map((person: any) => (
            <TableRow key={person.id}>
              <TableCell className="font-medium">
                <div className="flex items-center space-x-2">
                  {person.profilepict ? (
                    <img
                      src={person.profilepict}
                      alt={person.name}
                      className="w-8 h-8 rounded-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement
                        target.style.display = 'none'
                      }}
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                      <span className="text-xs font-medium">
                        {person.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <span>{person.name}</span>
                </div>
              </TableCell>
              <TableCell>{formatDate(person.bordDate.toISOString())}</TableCell>
              <TableCell>{person.bornPlace}</TableCell>
              <TableCell>
                <Badge variant="outline">{person.bloodType}</Badge>
              </TableCell>
              <TableCell>{person.religion}</TableCell>
              <TableCell className="max-w-xs truncate" title={person.address}>
                {person.address}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end space-x-2">
                  <PersonDialog person={person} onSuccess={handleEditSuccess}>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </PersonDialog>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm" disabled={deletePending}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Person</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete {person.name}? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      
                      {/* Display delete action errors */}
                      {deleteState.error && person.id === (deleteState as any).personId && (
                        <div className="p-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                          {deleteState.error}
                        </div>
                      )}
                      
                      <AlertDialogFooter>
                        <AlertDialogCancel disabled={deletePending}>Cancel</AlertDialogCancel>
                        <form action={deleteAction}>
                          <input type="hidden" name="id" value={person.id} />
                          <AlertDialogAction
                            type="submit"
                            disabled={deletePending}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            {deletePending && person.id === (deleteState as any).personId ? "Deleting..." : "Delete"}
                          </AlertDialogAction>
                        </form>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}