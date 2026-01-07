"use client"

import { useState, useRef } from "react"
import { Upload, Database, FileText, CheckCircle, X, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useDatabaseContext } from "@/components/database-provider"
import { useRouter } from "next/navigation"

export default function Dashboard() {
  const { loadDatabase, isLoading, error, dbName, tables } = useDatabaseContext()
  const router = useRouter()

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const isValidDbFile = (file: File) => {
    return (
      file.name.endsWith('.db') ||
      file.name.endsWith('.sqlite') ||
      file.name.endsWith('.sqlite3')
    )
  }

  const handleFile = (file: File) => {
    if (isValidDbFile(file)) {
      setSelectedFile(file)
    } else {
      alert('Format non supporté. Utilisez .db, .sqlite ou .sqlite3')
    }
  }

  const handleLoadDatabase = async () => {
    if (!selectedFile) return

    await loadDatabase(selectedFile)

    // Navigate to schema page after loading
    router.push('/schema')
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      handleFile(files[0])
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFile(files[0])
    }
  }

  const handleBrowseClick = () => {
    fileInputRef.current?.click()
  }

  const clearFile = () => {
    setSelectedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  // If database is already loaded, show different UI
  if (dbName && tables.length > 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-8">
        <div className="text-center mb-8">
          <div className="p-4 rounded-full bg-green-500/10 mx-auto mb-4 w-fit">
            <CheckCircle className="h-16 w-16 text-green-500" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Base de données chargée</h1>
          <p className="text-muted-foreground">{dbName}</p>
          <p className="text-sm text-muted-foreground mt-2">
            {tables.length} table{tables.length > 1 ? 's' : ''} trouvée{tables.length > 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex gap-4">
          <Button onClick={() => router.push('/schema')} className="gap-2">
            <Database className="h-4 w-4" />
            Voir le schéma
          </Button>
          <Button variant="outline" onClick={() => router.push('/data')} className="gap-2">
            <FileText className="h-4 w-4" />
            Explorer les données
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center p-8">
      <div className="text-center mb-8">
        <Database className="h-16 w-16 text-primary mx-auto mb-4" />
        <h1 className="text-3xl font-bold mb-2">Bienvenue sur DB-Flow Studio</h1>
        <p className="text-muted-foreground max-w-md">
          Visualisez, explorez et modifiez vos bases de données SQLite avec une interface moderne et intuitive.
        </p>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".db,.sqlite,.sqlite3"
        onChange={handleFileSelect}
        className="hidden"
      />

      {error && (
        <div className="w-full max-w-xl mb-4 p-4 bg-destructive/10 border border-destructive rounded-lg text-destructive text-sm">
          {error}
        </div>
      )}

      {selectedFile ? (
        // File selected state
        <div className="w-full max-w-xl border-2 border-primary rounded-xl p-8 text-center bg-primary/5">
          <div className="flex flex-col items-center gap-4">
            <div className="p-4 rounded-full bg-primary/20">
              <CheckCircle className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-1">Fichier sélectionné</h3>
              <p className="text-sm font-medium text-foreground">{selectedFile.name}</p>
              <p className="text-xs text-muted-foreground">{formatFileSize(selectedFile.size)}</p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="default"
                className="gap-2"
                onClick={handleLoadDatabase}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Chargement...
                  </>
                ) : (
                  <>
                    <Database className="h-4 w-4" />
                    Charger la base de données
                  </>
                )}
              </Button>
              <Button variant="outline" size="icon" onClick={clearFile} disabled={isLoading}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      ) : (
        // Dropzone
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={handleBrowseClick}
          className={`w-full max-w-xl border-2 border-dashed rounded-xl p-12 text-center transition-all cursor-pointer group ${isDragging
              ? 'border-primary bg-primary/10 scale-[1.02]'
              : 'border-border hover:border-primary/50 hover:bg-accent/50'
            }`}
        >
          <div className="flex flex-col items-center gap-4">
            <div className={`p-4 rounded-full transition-colors ${isDragging ? 'bg-primary/30' : 'bg-primary/10 group-hover:bg-primary/20'
              }`}>
              <Upload className={`h-8 w-8 text-primary ${isDragging ? 'animate-bounce' : ''}`} />
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-1">
                {isDragging ? 'Déposez le fichier ici' : 'Glissez-déposez votre fichier de base de données'}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Formats supportés : .db, .sqlite, .sqlite3
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="h-px bg-border flex-1 w-16" />
              <span className="text-xs text-muted-foreground">ou</span>
              <div className="h-px bg-border flex-1 w-16" />
            </div>
            <Button
              variant="outline"
              className="gap-2"
              onClick={(e) => {
                e.stopPropagation()
                handleBrowseClick()
              }}
            >
              <FileText className="h-4 w-4" />
              Parcourir les fichiers
            </Button>
          </div>
        </div>
      )}

      <div className="mt-12 grid grid-cols-3 gap-6 max-w-2xl">
        <div className="text-center p-4">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3">
            <Database className="h-5 w-5 text-primary" />
          </div>
          <h4 className="font-medium text-sm mb-1">Visualisation ERD</h4>
          <p className="text-xs text-muted-foreground">Schéma interactif de vos tables</p>
        </div>
        <div className="text-center p-4">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3">
            <FileText className="h-5 w-5 text-primary" />
          </div>
          <h4 className="font-medium text-sm mb-1">Exploration simple</h4>
          <p className="text-xs text-muted-foreground">Parcourez vos données facilement</p>
        </div>
        <div className="text-center p-4">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3">
            <Upload className="h-5 w-5 text-primary" />
          </div>
          <h4 className="font-medium text-sm mb-1">Modifications sûres</h4>
          <p className="text-xs text-muted-foreground">Scripts de migration automatiques</p>
        </div>
      </div>
    </div>
  )
}
