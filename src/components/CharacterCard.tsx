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

interface CharacterCardProps {
  character: Character;
}

const CharacterCard = ({ character }: CharacterCardProps) => {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'alive':
        return 'bg-green-500';
      case 'dead':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <img
        src={character.image}
        alt={character.name}
        className="w-full h-48 object-cover"
      />
      <div className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <div className={`w-3 h-3 rounded-full ${getStatusColor(character.status)}`}></div>
          <span className="text-sm text-gray-600 capitalize">{character.status}</span>
        </div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">{character.name}</h3>
        <div className="text-sm text-gray-600">
          <p className="mb-1">
            <span className="font-medium">Espèce:</span> {character.species}
          </p>
          <p className="mb-1">
            <span className="font-medium">Genre:</span> {character.gender}
          </p>
          <p>
            <span className="font-medium">Origine:</span> {character.origin.name}
          </p>
        </div>
      </div>
    </div>
  );
};

export default CharacterCard;
