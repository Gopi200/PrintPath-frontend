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

/**
 * Posts an image to the backend.
 * @param image The image file being posted.
 * @returns The path to the image.
 * @author Robin Walthuis
 */
export async function postImage(image: File): Promise<string> {
  const response = await fetch("http://localhost:4001/images/project", {
    method: "POST",
    body: image,
  });

  return (await response.json()) as string;
}

/**
 * Checks whether 2 forms are equal
 * @param form1 The first form
 * @param form2 The second form
 * @returns A boolean equals
 * @author Robin Walthuis
 */
export function formEquals(form1: FormData, form2: FormData): boolean {
  let returnValue = true;
  form1.forEach((value, key) => {
    if (returnValue) {
      returnValue =
        JSON.stringify(form2.get(key)?.valueOf()) ===
        JSON.stringify(value.valueOf());
    }
  });
  return returnValue;
}
