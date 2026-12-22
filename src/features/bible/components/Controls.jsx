import { Search, X } from "lucide-react";
import Button from "../../../components/ui/Button";
import Card from "../../../components/ui/Card";
import Input from "../../../components/ui/Input";
import Select from "../../../components/ui/Select";
import Spinner from "../../../components/ui/Spinner";

export default function Controls({
  bibles,
  bibleId,
  onBibleChange,
  books,
  bookId,
  onBookChange,
  query,
  onQueryChange,
  onSearch,
  onClearSearch,
  searching,
  hasActiveSearch,
  loadingBibles,
  loadingBooks,
}) {
  return (
    <Card as="section" className="animate-fade-in p-4 sm:p-5">
      <form
        onSubmit={onSearch}
        className="grid grid-cols-1 items-end gap-4 md:grid-cols-2 xl:grid-cols-12"
      >
        <div className="xl:col-span-3">
          <Select
            label="Versión"
            value={bibleId}
            onChange={(event) => onBibleChange(event.target.value)}
            disabled={loadingBibles || bibles.length === 0}
          >
            {bibles.length === 0 && (
              <option value="">
                {loadingBibles ? "Cargando versiones..." : "Sin versiones"}
              </option>
            )}
            {bibles.map((bible) => (
              <option key={bible.id} value={bible.id}>
                {bible.name}
                {bible.abbreviation ? ` (${bible.abbreviation})` : ""}
              </option>
            ))}
          </Select>
        </div>

        <div className="xl:col-span-3">
          <Select
            label="Libro"
            value={bookId}
            onChange={(event) => onBookChange(event.target.value)}
            disabled={loadingBooks || books.length === 0}
          >
            {books.length === 0 && (
              <option value="">
                {loadingBooks ? "Cargando libros..." : "Sin libros"}
              </option>
            )}
            {books.map((book) => (
              <option key={book.id} value={book.id}>
                {book.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex min-w-0 items-end gap-2 xl:col-span-6">
          <div className="min-w-0 flex-1">
            <Input
              label="Buscar pasaje o palabra"
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Ej. Juan 3:16 o amor"
              autoComplete="off"
              spellCheck={false}
              disabled={!bibleId}
            />
          </div>

          {hasActiveSearch && (
            <Button
              type="button"
              variant="ghost"
              onClick={onClearSearch}
              aria-label="Limpiar búsqueda"
              title="Limpiar búsqueda"
              className="shrink-0 px-3"
            >
              <X className="h-4 w-4" />
              <span className="hidden sm:inline">Limpiar</span>
            </Button>
          )}

          <Button
            type="submit"
            disabled={searching || !bibleId || !query.trim()}
            className="shrink-0"
          >
            {searching ? (
              <Spinner className="h-4 w-4" label="Buscando" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">
              {searching ? "Buscando..." : "Buscar"}
            </span>
          </Button>
        </div>
      </form>
    </Card>
  );
}
