"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTableColumnHeader } from "./data-table-column-header"

// This is a generic column generator since we don't know the schema ahead of time
export function generateColumns(columns: string[]): ColumnDef<any>[] {
    return [
        {
            id: "select",
            header: ({ table }) => (
                <Checkbox
                    checked={
                        table.getIsAllPageRowsSelected() ||
                        (table.getIsSomePageRowsSelected() && "indeterminate")
                    }
                    onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                    aria-label="Select all"
                    className="translate-y-[2px]"
                />
            ),
            cell: ({ row }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                    className="translate-y-[2px]"
                />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        ...columns.map((col) => ({
            accessorKey: col,
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={col} />
            ),
            cell: ({ row }) => {
                const value = row.getValue(col)

                if (value === null) {
                    return <span className="text-muted-foreground italic text-xs">NULL</span>
                }

                return (
                    <div className="flex space-x-2">
                        <span className="max-w-[500px] truncate font-medium">
                            {String(value)}
                        </span>
                    </div>
                )
            },
        }))
    ]
}
