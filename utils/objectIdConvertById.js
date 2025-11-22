const objectIdConvertById = (object) => {
  if (!object) return null;
  const convertedObject = { ...object._doc };
  convertedObject.id = convertedObject._id.toString();
  delete convertedObject._id;
  delete convertedObject.__v;
  return convertedObject;
};

export default objectIdConvertById;
