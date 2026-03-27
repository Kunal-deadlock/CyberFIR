export function FileUploader() {
  return `
    <div>
      <label class="dropzone" id="dropzone">
        Drop files here or click to upload evidence
        <input id="fileInput" type="file" multiple hidden />
      </label>
      <div id="fileList" class="file-list"></div>
    </div>
  `;
}
