"use strict";

// PUTやDELETEを送信し，成功したら次のページに移動する
function send(url, params, next) {
  fetch(url, params)
    .then((response) => response.json().then((result) => {
      if (!response.ok) throw new Error(result.message);
      location.href = next;
    }))
    .catch((error) => {
      document.querySelector("#message").textContent = "失敗しました：" + error.message;
    });
}

const form = document.querySelector("#edit-form");
if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();  // 通常のフォーム送信を止める
    const params = {
      method: "PUT",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(new FormData(form))
    };
    send(form.dataset.url, params, form.dataset.next);
  });
}

const button = document.querySelector("#delete-button");
if (button) {
  button.addEventListener("click", () => {
    send(button.dataset.url, { method: "DELETE" }, button.dataset.next);
  });
}
