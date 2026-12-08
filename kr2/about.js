"use strict";

async function loadAbout() {
  try {
    const response = await fetch("data/about.json");
    if (!response.ok) throw new Error("Не удалось прочитать сведения");
    const data = await response.json();
    document.getElementById("author-name").textContent = data.author.name;
    document.getElementById("author-group").textContent =
      data.author.group + " · " + data.author.university;
    const email = document.getElementById("author-email");
    email.textContent = data.author.email;
    email.href = "mailto:" + data.author.email;
    document.getElementById("work-one").href = data.author.workOne;
    document.getElementById("work-two").href = data.author.workTwo;
    document.getElementById("program-name").textContent = data.program.name;
    document.getElementById("program-description").textContent =
      data.program.description;
    document.getElementById("program-link").href = data.program.url;
    const team = document.getElementById("program-team");
    for (const person of data.team) {
      const article = document.createElement("article");
      article.className = "col";
      const profile = document.createElement("div");
      profile.className = "team-profile";
      const role = document.createElement("h3");
      role.textContent = person.role;
      const name = document.createElement("p");
      name.className = "profile-name";
      name.textContent = person.name;
      const link = document.createElement("a");
      link.href = person.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Профиль на сайте ВШЭ";
      profile.append(role, name, link);
      if (person.email) {
        const paragraph = document.createElement("p");
        paragraph.className = "mt-2 mb-0";
        const contact = document.createElement("a");
        contact.href = "mailto:" + person.email;
        contact.textContent = person.email;
        paragraph.append(contact);
        profile.append(paragraph);
      }
      article.append(profile);
      team.append(article);
    }
  } catch {
    document.getElementById("program-team").textContent =
      "Сведения о команде доступны по ссылке на официальный сайт программы.";
  }
}

loadAbout();
