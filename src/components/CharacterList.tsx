import { useState, useEffect, useCallback, useRef } from 'react';
import CharacterCard from './CharacterCard';

interface Character {
    id: number;
    name: string;
    status: string;
    species: string;
    type: string;
    gender: string;
    origin: {
        name: string;
        url: string;
    };
    location: {
        name: string;
        url: string;
    };
    image: string;
    episode: string[];
    url: string;
    created: string;
}

interface ApiResponse {
    info: {
        count: number;
        pages: number;
        next: string | null;
        prev: string | null;
    };
    results: Character[];
}

const CharacterList = () => {
    const [characters, setCharacters] = useState<Character[]>([]);
    const [filteredCharacters, setFilteredCharacters] = useState<Character[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
    const [showModal, setShowModal] = useState(false);
    const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const ITEMS_PER_PAGE = 20;

    useEffect(() => {
        fetchAllCharacters();
    }, []);

    useEffect(() => {
        filterCharacters();
    }, [characters, debouncedSearchTerm, statusFilter]);

    // Réinitialiser la page actuelle quand les filtres changent
    useEffect(() => {
        setCurrentPage(1);
    }, [debouncedSearchTerm, statusFilter]);

    // Debouncing pour la recherche
    useEffect(() => {
        if (debounceTimeoutRef.current) {
            clearTimeout(debounceTimeoutRef.current);
        }

        debounceTimeoutRef.current = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 500);

        return () => {
            if (debounceTimeoutRef.current) {
                clearTimeout(debounceTimeoutRef.current);
            }
        };
    }, [searchTerm]);

    // Fonction pour récupérer TOUS les personnages (toutes les pages)
    const fetchAllCharacters = async () => {
        try {
            setLoading(true);
            let allCharacters: Character[] = [];
            let nextPage: string | null = 'https://rickandmortyapi.com/api/character';

            // Parcourir toutes les pages
            while (nextPage) {
                const response = await fetch(nextPage);

                if (!response.ok) {
                    throw new Error('Erreur lors de la récupération des données');
                }

                const data: ApiResponse = await response.json();
                allCharacters = [...allCharacters, ...data.results];
                nextPage = data.info.next;
            }

            setCharacters(allCharacters);
            setError(null);
        } catch (err) {
            setError('Impossible de charger les personnages. Veuillez réessayer plus tard.');
            console.error('Error fetching characters:', err);
        } finally {
            setLoading(false);
        }
    };

    // const fetchCharacters = async () => {
    //     try {
    //         setLoading(true);
    //         const response = await fetch('https://rickandmortyapi.com/api/character');

    //         if (!response.ok) {
    //             throw new Error('Erreur lors de la récupération des données');
    //         }

    //         const data: ApiResponse = await response.json();
    //         setCharacters(data.results);
    //         setError(null);
    //     } catch (err) {
    //         setError('Impossible de charger les personnages. Veuillez réessayer plus tard.');
    //         console.error('Error fetching characters:', err);
    //     } finally {
    //         setLoading(false);
    //     }
    // };

    // const filterCharacters = () => {
    //     let filtered = characters;

    //     // Filtrer par nom
    //     if (debouncedSearchTerm) {
    //         filtered = filtered.filter(character =>
    //             character.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
    //         );
    //     }

    //     // Filtrer par statut
    //     if (statusFilter !== 'all') {
    //         filtered = filtered.filter(character =>
    //             character.status.toLowerCase() === statusFilter.toLowerCase()
    //         );
    //     }

    //     setFilteredCharacters(filtered);
    // };

    const filterCharacters = () => {
        let filtered = characters;

        // Filtrer par nom
        if (debouncedSearchTerm) {
            filtered = filtered.filter(character =>
                character.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
            );
        }

        // Filtrer par statut
        if (statusFilter !== 'all') {
            filtered = filtered.filter(character =>
                character.status.toLowerCase() === statusFilter.toLowerCase()
            );
        }

        setFilteredCharacters(filtered);
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
    };

    const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setStatusFilter(e.target.value);
    };

    const handlePreviousPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    const handleCharacterClick = (character: Character) => {
        setSelectedCharacter(character);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedCharacter(null);
    };



    const totalPages = Math.ceil(filteredCharacters.length / ITEMS_PER_PAGE);

    // Calculer les personnages à afficher pour la page actuelle
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const paginatedCharacters = filteredCharacters.slice(startIndex, endIndex);

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Chargement...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-center">
                    <div className="text-red-600 mb-4">
                        <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <p className="text-gray-600">{error}</p>
                    <button
                        onClick={fetchAllCharacters}
                        className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Réessayer
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="container mx-auto px-4 py-8">
                <h1 className="text-4xl font-bold text-center mb-8 text-blue-800">
                    Rick & Morty Character Explorer
                </h1>

                {/* Filtres */}
                <div className="flex flex-col md:flex-row gap-4 mb-8 justify-center">
                    <input
                        type="text"
                        placeholder="Rechercher un personnage..."
                        value={searchTerm}
                        onChange={handleSearchChange}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-96"
                    />

                    <select
                        value={statusFilter}
                        onChange={handleStatusChange}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-48"
                    >
                        <option value="all">Tous les statuts</option>
                        <option value="alive">Vivant</option>
                        <option value="dead">Mort</option>
                        <option value="unknown">Inconnu</option>
                    </select>
                </div>

                {/* Résultats */}
                {paginatedCharacters.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-gray-600 text-lg">
                            {debouncedSearchTerm || statusFilter !== 'all'
                                ? 'Aucun personnage trouvé pour ces critères.'
                                : 'Aucun personnage disponible.'}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-6">
                        {paginatedCharacters.map((character) => (
                            <div
                                key={character.id}
                                onClick={() => handleCharacterClick(character)}
                                className="cursor-pointer"
                            >
                                <CharacterCard character={character} />
                            </div>
                        ))}
                    </div>
                )}

                {/* Informations sur les résultats */}
                <div className="mt-8 text-center text-gray-600">
                    <p>
                        {filteredCharacters.length} personnage{filteredCharacters.length > 1 ? 's' : ''} trouvé{filteredCharacters.length > 1 ? 's' : ''}
                        {debouncedSearchTerm && ` pour "${debouncedSearchTerm}"`}
                        {statusFilter !== 'all' && ` avec le statut "${statusFilter}"`}
                    </p>
                </div>
                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="mt-8 flex justify-center items-center gap-4">
                        <button
                            onClick={handlePreviousPage}
                            disabled={currentPage === 1}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                        >
                            Précédent
                        </button>
                        <span className="text-gray-600">
                            Page {currentPage} sur {totalPages}
                        </span>
                        <button
                            onClick={handleNextPage}
                            disabled={currentPage === totalPages}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                        >
                            Suivant
                        </button>
                    </div>
                )}

                {/* Modale de détails */}
                {showModal && selectedCharacter && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
                        <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                            <div className="relative">
                                <button
                                    onClick={handleCloseModal}
                                    className="absolute top-4 right-4 text-white hover:text-red-500 z-10"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>

                                <img
                                    src={selectedCharacter.image}
                                    alt={selectedCharacter.name}
                                    className="w-full h-64 object-cover rounded-t-lg"
                                />
                            </div>

                            <div className="p-6">
                                <h2 className="text-2xl font-bold mb-4">{selectedCharacter.name}</h2>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-3 h-3 rounded-full ${selectedCharacter.status.toLowerCase() === 'alive' ? 'bg-green-500' :
                                                selectedCharacter.status.toLowerCase() === 'dead' ? 'bg-red-500' :
                                                    'bg-gray-500'
                                                }`}></div>
                                            <span className="font-medium">Statut:</span>
                                            <span className="capitalize">{selectedCharacter.status}</span>
                                        </div>

                                        <div>
                                            <span className="font-medium">Espèce:</span> {selectedCharacter.species}
                                        </div>

                                        <div>
                                            <span className="font-medium">Genre:</span> {selectedCharacter.gender}
                                        </div>

                                        {selectedCharacter.type && (
                                            <div>
                                                <span className="font-medium">Type:</span> {selectedCharacter.type}
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <div>
                                            <span className="font-medium">Origine:</span>
                                            <div className="text-sm text-gray-600">{selectedCharacter.origin.name}</div>
                                        </div>

                                        <div>
                                            <span className="font-medium">Localisation:</span>
                                            <div className="text-sm text-gray-600">{selectedCharacter.location.name}</div>
                                        </div>

                                        <div>
                                            <span className="font-medium">Épisodes:</span>
                                            <div className="text-sm text-gray-600">{selectedCharacter.episode.length} épisodes</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 text-sm text-gray-500">
                                    Créé le: {new Date(selectedCharacter.created).toLocaleDateString('fr-FR')}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CharacterList;
