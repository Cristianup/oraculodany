import React from 'react';

interface YouTubeEmbedProps {
  url: string;
}

const getVideoId = (url: string): string | null => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

export const YouTubeEmbed: React.FC<YouTubeEmbedProps> = ({ url }) => {
  const videoId = getVideoId(url);

  if (!videoId) {
    return (
      <div className="w-full h-48 bg-black/20 flex items-center justify-center rounded-lg text-sm opacity-70">
        Vídeo indisponível ou link inválido
      </div>
    );
  }

  return (
    <div className="relative w-full h-0 pb-[56.25%] rounded-lg overflow-hidden shadow-lg my-4">
      <iframe
        className="absolute top-0 left-0 w-full h-full"
        src={`https://www.youtube.com/embed/${videoId}`}
        title="YouTube video player"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
};