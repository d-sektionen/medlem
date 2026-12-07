import { useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import useSWR from "swr";
import useModal from "../modal/useModal";
import PhotoCard from "./photoCard";
import PhotoModal from "./photoModal";
import {
  albumPanel,
  large as largeClass,
  photoGrid,
} from "./photos.module.css";

const AlbumPanel = ({ album, initialPhotoId }) => {
  const { data: photos } = useSWR(`/photos/photos/?album=${album.id}`);

  const [openPhotoModal] = useModal(PhotoModal);
  const [, setSearchParams] = useSearchParams();
  const openedPhotoId = useRef(null);
  const showPhotoModalRef = useRef(null);

  const featuredPhotos = useMemo(() => {
    if (!photos) return [];
    return photos.filter((photo) => photo.featured);
  }, [photos]);

  const nonFeaturedPhotos = useMemo(() => {
    if (!photos) return [];
    return photos.filter((photo) => !photo.featured);
  }, [photos]);

  const showPhotoModal = (photo) => {
    console.log("showPhotoModal", photo);
    openPhotoModal(
      photo.title,
      {
        photo,
        albumId: album.id,
        onNext: () => showRelativePhoto(photo, 1),
        onPrevious: () => showRelativePhoto(photo, -1),
      },
      { floating: true },
    );
  };

  const showRelativePhoto = (photo, direction) => {
    if (!photos) return;

    const currentIndex = photos.findIndex((p) => p.id === photo.id);
    if (currentIndex === -1) return;

    const nextIndex =
      (currentIndex + direction + photos.length) % photos.length;
    showPhotoModal(photos[nextIndex]);
  };

  useEffect(() => {
    showPhotoModalRef.current = showPhotoModal;
  });

  useEffect(() => {
    if (!initialPhotoId || !photos) return;
    if (openedPhotoId.current === initialPhotoId) return;

    const photoId = parseInt(initialPhotoId, 10);
    const photo = photos.find((p) => p.id === photoId);

    if (!photo) return;

    openedPhotoId.current = initialPhotoId;
    showPhotoModalRef.current(photo);

    setSearchParams(
      (prevParams) => {
        const newParams = new URLSearchParams(prevParams);
        newParams.delete("photo");
        return newParams;
      },
      { replace: true },
    );
  }, [initialPhotoId, photos, setSearchParams]);

  return (
    <div className={albumPanel}>
      {album ? (
        <>
          <h1>{album.title}</h1>

          <p>{album.description}</p>

          {featuredPhotos.length > 0 && (
            <>
              <h2>Utvalda foton</h2>

              <PhotoList
                photos={featuredPhotos}
                onPhotoClick={showPhotoModal}
                large={true}
              />

              <hr></hr>
            </>
          )}

          {nonFeaturedPhotos.length > 0 && (
            <PhotoList
              photos={nonFeaturedPhotos}
              onPhotoClick={showPhotoModal}
            />
          )}

          {nonFeaturedPhotos.length === 0 && featuredPhotos.length === 0 && (
            <p>Det finns inga foton i detta album.</p>
          )}
        </>
      ) : (
        <p>Laddar album...</p>
      )}
    </div>
  );
};

const PhotoList = ({ photos, onPhotoClick, large = false }) => {
  return (
    <div className={`${photoGrid} ${large ? largeClass : ""}`}>
      {photos.map((photo) => (
        <PhotoCard
          key={photo.id}
          photo={photo}
          onClick={() => onPhotoClick(photo)}
        />
      ))}
    </div>
  );
};

export default AlbumPanel;
