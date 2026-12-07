import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import useSWR from "swr";
import BigPixels from "../layout/bigPixels";
import { GridContainer, GridItem } from "../ui/grid";
import TitleChooser from "../ui/titleChooser";
import usePageContext from "../usePageContext";
import AlbumPanel from "./albumPanel";

const PhotosPage = () => {
  const { title } = usePageContext();

  const [album, setAlbum] = useState(null);
  const { data: albums } = useSWR("/photos/albums/");

  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    const albumId = searchParams.get("album");

    if (!albumId || !albums) return;

    const foundAlbum = albums.find(
      (album) => album.id === parseInt(albumId, 10),
    );

    if (!foundAlbum) return;

    setAlbum(foundAlbum);
    setSearchParams(
      (prevParams) => {
        const newParams = new URLSearchParams(prevParams);
        newParams.delete("album");
        return newParams;
      },
      {
        replace: true,
      },
    );
  }, [searchParams, setSearchParams, albums]);

  const initialPhotoId = searchParams.get("photo");

  return (
    <BigPixels>
      <GridContainer>
        <GridItem fullWidth>
          <TitleChooser
            title={title}
            choice={album}
            setChoice={setAlbum}
            choices={albums ?? []}
            label="title"
            hintLabel="Välj ett album"
          />
        </GridItem>
        {album && (
          <GridItem fullWidth={true}>
            <AlbumPanel album={album} initialPhotoId={initialPhotoId} />
          </GridItem>
        )}
      </GridContainer>
    </BigPixels>
  );
};

export default PhotosPage;
