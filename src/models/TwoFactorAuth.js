const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const TwoFactorAuth = sequelize.define('TwoFactorAuth', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    secret: {
      type: DataTypes.STRING,
      allowNull: false
    },
    backupCodes: {
      type: DataTypes.JSON,
      allowNull: true
    },
    isEnabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    verifiedAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    tableName: 'two_factor_auths',
    timestamps: true
  });

  TwoFactorAuth.associate = (models) => {
    TwoFactorAuth.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user'
    });
  };

  return TwoFactorAuth;
};
