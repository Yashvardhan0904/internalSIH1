// src/components/Search/SearchInterface.tsx

import { useState } from "react"
import { Search, FileText, Link2, Bookmark } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

// --- TYPES SECTION ---
// We define the shape of the data we expect from the backend API.
interface IcdMatch {
  icd_id: string;
  title_norm: string;
  definition: string;
  final_score: number;
  // Add other fields from your API if you need them
}

interface ApiResponse {
  query: string;
  matches: IcdMatch[];
  error?: string;
}

// --- COMPONENT START ---
export function SearchInterface() {
  const [searchTerm, setSearchTerm] = useState("")
  // This state will now hold the array of matches from our API
  const [icdMatches, setIcdMatches] = useState<IcdMatch[]>([])
  // We'll use this to show a "No results found" or an empty state
  const [hasSearched, setHasSearched] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // This is your backend API URL
  const API_BASE_URL = 'http://127.0.0.1:8000';

  // --- UPDATED handleSearch FUNCTION ---
  const handleSearch = async () => {
    if (!searchTerm.trim()) return
    
    setIsSearching(true)
    setHasSearched(true) // We've now performed a search
    setIcdMatches([])   // Clear previous results
    setError(null)      // Clear previous errors

    try {
      const response = await fetch(`${API_BASE_URL}/api/map-term`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchTerm }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data: ApiResponse = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        setIcdMatches(data.matches);
      }
    } catch (err: any) {
      console.error("Failed to fetch mapping:", err);
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsSearching(false)
    }
  }

  // A simple function to get a color based on the score (0 to 1)
  const getConfidenceColor = (score: number) => {
    const percentage = score * 100;
    if (percentage >= 80) return "bg-green-500";
    if (percentage >= 60) return "bg-yellow-500";
    return "bg-red-500";
  }

  return (
    <div className="min-h-screen pt-16 bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Search Section (This part remains mostly the same) */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="text-center mb-6">
            <h2 className="text-3xl font-bold text-foreground mb-2">
              Map NAMASTE Terms to ICD-11
            </h2>
            <p className="text-muted-foreground">
              Search for traditional medicine terms and find their international classifications
            </p>
          </div>
          <div className="flex gap-2 max-w-2xl mx-auto">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Enter NAMASTE term (e.g., Agnimandya)"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="pl-10 h-12 text-lg"
              />
            </div>
            <Button 
              onClick={handleSearch}
              disabled={isSearching || !searchTerm.trim()}
              className="btn-medical h-12 px-6"
            >
              {isSearching ? "Searching..." : "Search"}
            </Button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
           <div className="max-w-4xl mx-auto p-4 rounded-md bg-red-900 border border-red-700 text-red-300">
             <strong>Error:</strong> {error}
           </div>
        )}

        {/* Results Section (This part is updated to show real data) */}
        {hasSearched && !isSearching && !error && (
          <div className="max-w-4xl mx-auto">
             {icdMatches.length > 0 ? (
               <div className="space-y-4">
                 <h3 className="text-xl font-semibold mb-2 text-foreground">
                   Top {icdMatches.length} ICD-11 Matches for "{searchTerm}"
                 </h3>
                 {icdMatches.map((match) => (
                   <Card key={match.icd_id} className="card-medical">
                     <CardHeader>
                       <CardTitle className="text-lg text-primary">
                         {match.icd_id} - {match.title_norm}
                       </CardTitle>
                     </CardHeader>
                     <CardContent className="space-y-4">
                       <p className="text-muted-foreground">{match.definition}</p>
                       <div>
                         <div className="flex items-center justify-between mb-1">
                           <span className="text-sm font-medium text-foreground">
                             Confidence Score
                           </span>
                           <span className="text-sm font-bold text-foreground">
                             {(match.final_score * 100).toFixed(2)}%
                           </span>
                         </div>
                         <div className="w-full bg-muted rounded-full h-2.5">
                           <div 
                             className={`${getConfidenceColor(match.final_score)} h-2.5 rounded-full`}
                             style={{ width: `${match.final_score * 100}%` }}
                           />
                         </div>
                       </div>
                       <div className="flex gap-2 pt-2">
                          <Button variant="outline" size="sm" className="flex-1" disabled>
                            <Link2 className="w-4 h-4 mr-2" />
                            View in ConceptMap
                          </Button>
                          <Button className="flex-1 btn-medical" disabled>
                            <Bookmark className="w-4 h-4 mr-2" />
                            Save Mapping
                          </Button>
                       </div>
                     </CardContent>
                   </Card>
                 ))}
               </div>
             ) : (
                <div className="text-center py-16">
                  <h3 className="text-lg font-medium text-foreground">No matches found.</h3>
                  <p className="text-muted-foreground">Please try a different search term.</p>
                </div>
             )}
          </div>
        )}

        {/* Empty State (Before first search) */}
        {!hasSearched && !isSearching && (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">
              Start by searching for a NAMASTE term
            </h3>
          </div>
        )}
      </div>
    </div>
  )
}