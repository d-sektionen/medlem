import { useContext } from "react";
import BigPixels from "./layout/bigPixels";
import { UserContext } from "./layout/layout";
import MembershipPanel from "./membershipPanel";
import { GridContainer, GridItem } from "./ui/grid";

const IndexPage = () => {
  const [user] = useContext(UserContext);

  const greeting = user.first_name ? `Hej ${user.first_name}!` : "Hej!";

  return (
    <BigPixels>
      <GridContainer>
        {!user.membership && (
          <GridItem>
            <MembershipPanel />
          </GridItem>
        )}
        <GridItem>
          <h1>{greeting}</h1>
          <p>
            Välkommen till D-sektionens medlemssida. I sidomenyn finns våra
            tjänster för medlemmar.
          </p>
        </GridItem>
      </GridContainer>
    </BigPixels>
  );
};

export default IndexPage;
