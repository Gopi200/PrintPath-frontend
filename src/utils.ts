/**
 * Function to calculate the difference between 2 timestamps
 * @author Robin Walthuis
 * @param startDate Start date in ms
 * @param endDate End date in ms
 * @returns Time difference in human readable string
 */

export function timeDifference(startDate: number, endDate: number): string {
  //TODO Let this handle negative differences better
  let timeLeft = Math.floor(Math.abs(endDate - startDate) / 1000);
  let timeUnit = "second";
  if (timeLeft >= 60) {
    timeLeft = Math.floor(timeLeft / 60);
    timeUnit = "minute";
    if (timeLeft >= 60) {
      timeLeft = Math.floor(timeLeft / 60);
      timeUnit = "hour";
      if (timeLeft >= 24) {
        timeLeft = Math.floor(timeLeft / 24);
        timeUnit = "day";
        if (timeLeft >= 30) {
          timeLeft = Math.floor(timeLeft / 30);
          timeUnit = "month";
          if (timeLeft >= 12) {
            timeLeft = Math.floor(timeLeft / 12);
            timeUnit = "year";
          }
        }
      }
    }
  }

  if (timeLeft >= 2) {
    timeUnit += "s";
  }

  return timeLeft.toString() + " " + timeUnit;
}

/**
 * Function to get a template as a node to apply as a child
 * @author Robin Walthuis
 * @param id The id of the template element
 * @returns A node of the contents of the template
 */
export function getTemplateAsChildNode(id: string): Node {
  return (document.getElementById(id) as HTMLTemplateElement).content.cloneNode(
    true
  );
}