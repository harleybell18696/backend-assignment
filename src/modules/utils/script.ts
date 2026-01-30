import { roleService } from '../role';

const createDefaultRole = async () => {
  const role = await roleService.findRole({});
  if (!role) {
    await roleService.createRole({
      name: 'Admin',
    });
  }
};

const startScripts = async () => {
  await createDefaultRole();
};

export default startScripts;
