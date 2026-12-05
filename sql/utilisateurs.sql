create user 'nexusRead'@'localhost' identified by '';
grant select,execute on Nexuschat.* to 'nexusRead'@'%';
flush privileges;


create user 'nexusCreate'@'localhost' identified by "";
grant select,create,execute,update,insert on Nexuschat.* to 'nexusWrite'@'%';
flush privileges;