import PropTypes from "prop-types";
import { useEffect, useMemo, useRef } from "react";
import { Button } from "./buttons";
import { actions, hint, selectContainer, titleChooser } from "./ui.module.css";

const TitleChooser = ({
  title,
  choices = [],
  categorizedChoices = {},
  choice = null,
  setChoice = () => {},
  label = "",
  hintLabel = "Välj ett objekt",
  action = null,
  actionLabel = "",
  noChoicesLabel = "",
  onChange = () => {},
}) => {
  const allChoices = useMemo(
    () => [
      ...(choices || []),
      // merge all categorized choices to single array.
      ...Object.values(categorizedChoices).flat(),
    ],
    [choices, categorizedChoices],
  );

  const restoredChoice = useRef(false);

  // Re-select the previously selected choice once the choices are available.
  // This must run at most once so it cannot override a later programmatic
  // selection, such as an album opened through a shared deep link.
  useEffect(() => {
    if (restoredChoice.current || allChoices.length === 0) {
      return;
    }

    restoredChoice.current = true;

    const savedChoice = sessionStorage.getItem(`${title}-selectedItem`);
    if (!savedChoice) {
      return;
    }

    const selectedItem = allChoices.find(
      (item) => `${item.id}` === savedChoice,
    );
    if (selectedItem) {
      setChoice(selectedItem);
    }
  }, [allChoices, setChoice, title]);

  return (
    <div className={titleChooser}>
      <h1>{title}</h1>
      <div className={actions}>
        {allChoices.length ? (
          <div className={selectContainer}>
            <select
              onChange={(e) => {
                const selectedValue = e.target.value;
                const selectedItem =
                  selectedValue === ""
                    ? null
                    : allChoices.filter((i) => `${i.id}` === selectedValue)[0];
                setChoice(selectedItem);
                onChange(e);

                // Save the selected item for refresh re-select
                if (selectedItem) {
                  sessionStorage.setItem(
                    `${title}-selectedItem`,
                    selectedItem.id,
                  );
                } else {
                  sessionStorage.removeItem(`${title}-selectedItem`);
                }
              }}
              value={choice ? choice.id : ""}
            >
              <option hidden value="" />
              {choices.sort().map((c) => (
                <option value={c.id} key={c.id}>
                  {c[label]}
                </option>
              ))}
              {Object.keys(categorizedChoices)
                .sort()
                .map((key) => (
                  <optgroup label={key} key={key}>
                    {categorizedChoices[key].sort().map((c) => (
                      <option value={c.id} key={c.id}>
                        {c[label]}
                      </option>
                    ))}
                  </optgroup>
                ))}
            </select>
            {choice === null && <div className={hint}>{hintLabel}</div>}
          </div>
        ) : (
          <span>{noChoicesLabel}</span>
        )}

        {action && <Button onClick={action}>{actionLabel}</Button>}
      </div>
    </div>
  );
};

TitleChooser.propTypes = {
  title: PropTypes.string.isRequired,
  choices: PropTypes.array,
  categorizedChoices: PropTypes.object,
  choice: PropTypes.object,
  setChoice: PropTypes.func,
  label: PropTypes.string,
  hintLabel: PropTypes.string,
  action: PropTypes.func,
  actionLabel: PropTypes.string,
  noChoicesLabel: PropTypes.string,
  onChange: PropTypes.func,
};

export default TitleChooser;
